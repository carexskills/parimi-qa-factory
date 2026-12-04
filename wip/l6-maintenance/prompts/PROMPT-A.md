Create the file preflight.sh in this folder. Plain bash, curl and jq only.

Requirements:
- Start with set -u. Read JIRA_BASE_URL, JIRA_CLOUD_ID, JIRA_EMAIL and
  JIRA_API_TOKEN from the environment. If any is missing, print its name and
  exit 2.
- Check 1, Jira site URL: curl the myself endpoint under
  https://<site>/rest/api/3/myself with basic auth, print the HTTP status
  only (curl -o /dev/null -w "%{http_code}").
- Check 2, Jira gateway: the same call through
  https://api.atlassian.com/ex/jira/<JIRA_CLOUD_ID>/rest/api/3/myself,
  print the HTTP status only.
- Check 3, models: if OPENAI_API_KEY is set, curl
  https://api.openai.com/v1/models with a Bearer header and print the model
  ids with jq -r '.data[].id'. If it is not set, print "models: skipped".
- Label every line: "site:", "gateway:", "models:".
- Exit 1 if the gateway status is not 200, else exit 0.
- Never print any secret value.
