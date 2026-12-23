# DISTRIBUTION_ID for the app branch's scripts/deploy.sh.
output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.portfolio.id
}

output "cloudfront_domain_name" {
  value = aws_cloudfront_distribution.portfolio.domain_name
}

output "bucket_name" {
  value = local.bucket_name
}
