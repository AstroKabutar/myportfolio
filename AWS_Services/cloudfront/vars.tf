variable "project_name" {
  type    = string
  default = "MyPortfolio"
}

variable "region" {
  type    = string
  default = "ap-south-1"
}

# The CloudFront distribution already exists (made by hand) — this is its ID,
# so the `import` block in main.tf brings it under this module's management
# instead of creating a second one. Placeholder: replace "CDN" with the real
# ID (E...) before plan/apply.
variable "cloudfront_distribution_id" {
  type    = string
  default = "CDN"
}

# Custom domain(s) the distribution answers on. Must match what the existing
# distribution has (or what you want it to have) — anything removed here is
# removed from the distribution on apply. Empty = *.cloudfront.net only.
variable "aliases" {
  type    = list(string)
  default = []
}

# Must be an ACM cert in us-east-1 regardless of var.region — CloudFront only
# accepts certs from that region. Required when var.aliases is set.
# null = CloudFront's default certificate.
variable "acm_certificate_arn" {
  type    = string
  default = null
}

# If the distribution is on a CloudFront pricing plan, it requires a web ACL
# and rejects an update that would remove it. Must be the ACL's ARN
# (aws_wafv2_web_acl.arn), not its name. null = no web ACL.
variable "web_acl_id" {
  type    = string
  default = null
}

# The Route 53 hosted zone that owns var.aliases, so alias records can be
# created in it. null = don't manage DNS here.
variable "route53_hosted_zone_id" {
  type    = string
  default = null
}
