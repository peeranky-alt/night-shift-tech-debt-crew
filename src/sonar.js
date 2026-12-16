export function normaliseIssues(raw) {
  return (raw.issues || []).map(issue => ({
    key: issue.key,
    rule: issue.rule,
    severity: issue.severity || 'INFO',
    type: issue.type || 'CODE_SMELL',
    component: issue.component || 'unknown',
    line: issue.line || 0,
    message: issue.message || 'No message'
  }));
}

export async function fetchIssues({ projectKey, fetchImpl = fetch }) {
  const token = process.env.SONAR_TOKEN;
  if (!token) throw new Error('SONAR_TOKEN environment variable is missing');

  const auth = Buffer.from(`${token}:`).toString('base64');
  const url = `https://sonarcloud.io/api/issues/search?componentKeys=${projectKey}&resolved=false&ps=100`;

  const response = await fetchImpl(url, {
    headers: {
      Authorization: `Basic ${auth}`
    }
  });

  if (!response.ok) {
    throw new Error(`SonarQube API returned status ${response.status}`);
  }

  const data = await response.json();
  return normaliseIssues(data);
}
