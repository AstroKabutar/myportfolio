variable "project_name" {
  type    = string
  default = "MyPortfolio"
}

# Region the chat calls Bedrock in (BEDROCK_REGION in the app).
variable "region" {
  type    = string
  default = "ap-south-1"
}

# Model the key may call (BEDROCK_MODEL_ID in the app). Gemma 3 4B is the
# cheapest text model on Bedrock's pricing page for Mumbai ($0.05 in / $0.09
# out per 1M tokens) and small enough to answer fast. AWS lists it as legacy,
# end of life Mar 30, 2027: change this and the app's env together.
variable "model_id" {
  type    = string
  default = "google.gemma-3-4b-it"
}
