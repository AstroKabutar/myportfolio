variable "project_name" {
  type    = string
  default = "MyPortfolio"
}

variable "region" {
  type    = string
  default = "ap-south-1"
}

# Globally unique across all of S3. A new bucket, separate from the old
# public website bucket, so the old site keeps working until the
# distribution is switched over. Media is copied across once (see README).
variable "bucket_name" {
  type    = string
  default = "project-myportfolio"
}
