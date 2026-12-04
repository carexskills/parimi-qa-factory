#!/usr/bin/env bash
set -u

for name in JIRA_BASE_URL JIRA_CLOUD_ID JIRA_EMAIL JIRA_API_TOKEN; do
    if [[ -z ${!name:-} ]]; then
        label=site
        if [[ $name == JIRA_CLOUD_ID ]]; then
            label=gateway
        fi
        printf '%s: missing %s\n' "$label" "$name" >&2
        exit 2
    fi
done

site_status=$(curl -q -s --basic --user "$JIRA_EMAIL:$JIRA_API_TOKEN" \
    -o /dev/null -w "%{http_code}" -- "${JIRA_BASE_URL%/}/rest/api/3/myself")
printf 'site: %s\n' "${site_status:-000}"

gateway_status=$(curl -q -s --basic --user "$JIRA_EMAIL:$JIRA_API_TOKEN" \
    -o /dev/null -w "%{http_code}" -- \
    "https://api.atlassian.com/ex/jira/$JIRA_CLOUD_ID/rest/api/3/myself")
printf 'gateway: %s\n' "${gateway_status:-000}"

if [[ -v OPENAI_API_KEY ]]; then
    curl -q -fs --header "Authorization: Bearer $OPENAI_API_KEY" \
        https://api.openai.com/v1/models |
        jq -r '.data[].id' 2>/dev/null |
        while IFS= read -r model_id; do
            printf 'models: %s\n' "$model_id"
        done
else
    printf 'models: skipped\n'
fi

if [[ $gateway_status != 200 ]]; then
    exit 1
fi
exit 0
