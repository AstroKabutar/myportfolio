terraform {
  required_version = ">= 1.6"

  backend "local" {
    path = "../../terraform-state/cloudfront.tfstate"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project = "MyPortfolio"
    }
  }
}

locals {
  bucket_name                 = data.terraform_remote_state.s3.outputs.bucket_name
  bucket_arn                  = data.terraform_remote_state.s3.outputs.bucket_arn
  bucket_regional_domain_name = data.terraform_remote_state.s3.outputs.bucket_regional_domain_name
  custom_cert                 = var.acm_certificate_arn != null
}

# ------------------------------------------------------------------------------
# CloudFront — fronts the portfolio bucket for the site and its photos. The
# distribution itself already exists (made by hand); the `import` block below
# brings it under this resource's management on the next apply instead of
# creating a second one. Its ID is var.cloudfront_distribution_id ("CDN"
# placeholder in vars.tf until apply).
# ------------------------------------------------------------------------------

import {
  to = aws_cloudfront_distribution.portfolio
  id = var.cloudfront_distribution_id
}

# OAC, not the older OAI — lets CloudFront sign requests to the bucket
# without the bucket needing to be public or use a legacy CloudFront
# "canonical user" grant.
resource "aws_cloudfront_origin_access_control" "portfolio" {
  name                              = "${var.project_name}-site-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# The Next.js export writes each route as a folder (projects/index.html).
# S3's REST endpoint has no index documents, so map /projects and /projects/
# to /projects/index.html at the edge. Files with an extension (photos,
# _next assets, .txt payloads) pass through untouched.
resource "aws_cloudfront_function" "index_rewrite" {
  name    = "${var.project_name}-index-rewrite"
  runtime = "cloudfront-js-2.0"
  comment = "Rewrite folder URIs to index.html"
  publish = true
  code    = <<-EOT
    function handler(event) {
      var request = event.request;
      var uri = request.uri;
      if (uri.endsWith('/')) {
        request.uri = uri + 'index.html';
      } else if (uri.split('/').pop().indexOf('.') === -1) {
        request.uri = uri + '/index.html';
      }
      return request;
    }
  EOT
}

resource "aws_cloudfront_distribution" "portfolio" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "myportfolio s3 cdn"
  default_root_object = "index.html"
  aliases             = var.aliases

  origin {
    domain_name              = local.bucket_regional_domain_name
    origin_id                = "s3-portfolio"
    origin_access_control_id = aws_cloudfront_origin_access_control.portfolio.id
  }

  default_cache_behavior {
    target_origin_id       = "s3-portfolio"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true

    # Managed-CachingOptimized — no cookies/query strings forwarded. It still
    # honours the object's Cache-Control, which scripts/deploy.sh sets:
    # HTML revalidates, hashed _next/static assets cache for a year.
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.index_rewrite.arn
    }
  }

  # With OAC and no s3:ListBucket, S3 answers a missing key with 403, not 404.
  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # Custom domain cert if one is set, otherwise the *.cloudfront.net cert.
  viewer_certificate {
    cloudfront_default_certificate = !local.custom_cert
    acm_certificate_arn            = var.acm_certificate_arn
    ssl_support_method             = local.custom_cert ? "sni-only" : null
    minimum_protocol_version       = local.custom_cert ? "TLSv1.2_2021" : "TLSv1"
  }

  web_acl_id = var.web_acl_id

  tags = {
    Name = "MyPortfolioS3"
  }
}

# Alias record so each name in var.aliases resolves to this distribution.
# Only made when a hosted zone is given. CloudFront's hosted_zone_id is the
# same fixed value for every distribution, not this one's own zone.
resource "aws_route53_record" "portfolio" {
  for_each = var.route53_hosted_zone_id == null ? toset([]) : toset(var.aliases)

  zone_id = var.route53_hosted_zone_id
  name    = each.value
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.portfolio.domain_name
    zone_id                = aws_cloudfront_distribution.portfolio.hosted_zone_id
    evaluate_target_health = false
  }
}

# Grants CloudFront (via its OAC, scoped to this exact distribution) read
# access — the only way into the bucket now that public access is blocked
# in AWS_Services/s3. Deploys write with your own IAM credentials.
resource "aws_s3_bucket_policy" "portfolio_cloudfront_read" {
  bucket = local.bucket_name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${local.bucket_arn}/*"
      Condition = {
        StringEquals = {
          "AWS:SourceArn" = aws_cloudfront_distribution.portfolio.arn
        }
      }
    }]
  })
}
