terraform {
  required_version = ">= 1.6"

  backend "local" {
    path = "../../terraform-state/s3.tfstate"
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

# ------------------------------------------------------------------------------
# Media bucket — photos and the walkthrough video under src/ (same keys as
# the old site). The site itself runs on Amplify/Vercel and loads these
# through CloudFront. Private: the only way in is CloudFront's OAC, granted
# by the bucket policy in AWS_Services/cloudfront.
# ------------------------------------------------------------------------------
resource "aws_s3_bucket" "portfolio" {
  bucket = var.bucket_name

  tags = {
    Name = "${var.project_name}-media"
  }
}

resource "aws_s3_bucket_public_access_block" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Keeps old object versions so an overwritten or deleted photo can be restored.
resource "aws_s3_bucket_versioning" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Don't keep replaced versions forever.
resource "aws_s3_bucket_lifecycle_configuration" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  rule {
    id     = "expire-old-versions"
    status = "Enabled"

    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }

  depends_on = [aws_s3_bucket_versioning.portfolio]
}
