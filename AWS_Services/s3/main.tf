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
# Portfolio bucket — holds the Next.js static export at the root and the
# photos/video under src/ (same keys as the old site). Private: the only way
# in is CloudFront's OAC, granted by the bucket policy in AWS_Services/cloudfront.
# No website hosting; folder URLs are resolved by the CloudFront Function.
# ------------------------------------------------------------------------------
resource "aws_s3_bucket" "portfolio" {
  bucket = var.bucket_name

  tags = {
    Name = "${var.project_name}-site"
  }
}

resource "aws_s3_bucket_public_access_block" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Keeps old object versions so a bad deploy (sync --delete) can be rolled back.
resource "aws_s3_bucket_versioning" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Every deploy overwrites the HTML; don't keep those old versions forever.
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
