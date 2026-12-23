# Read by AWS_Services/cloudfront via terraform_remote_state (local backend),
# not a tag-based data lookup.
output "bucket_name" {
  value = aws_s3_bucket.portfolio.id
}

output "bucket_arn" {
  value = aws_s3_bucket.portfolio.arn
}

output "bucket_regional_domain_name" {
  value = aws_s3_bucket.portfolio.bucket_regional_domain_name
}
