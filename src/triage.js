export function scoreIssue(issue) {
  let score = 0;
  switch (issue.severity) {
    case 'BLOCKER': score += 50; break;
    case 'CRITICAL': score += 40; break;
    case 'MAJOR': score += 25; break;
    case 'MINOR': score += 10; break;
    case 'INFO': score += 3; break;
  }
  switch (issue.type) {
    case 'VULNERABILITY': score += 20; break;
    case 'SECURITY_HOTSPOT': score += 15; break;
    case 'BUG': score += 10; break;
  }
  return score;
}

export function triageIssues(issues) {
  return issues
    .map(issue => {
      const score = scoreIssue(issue);
      let lane = 'backlog';
      if (score >= 40) lane = 'fix-now';
      else if (score >= 15) lane = 'tonight';
      return { ...issue, score, lane };
    })
    .sort((a, b) => b.score - a.score);
}
