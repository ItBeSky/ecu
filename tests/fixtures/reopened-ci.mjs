// A cancelled CI and a distinct successful run after reopening on the same head.
export function reopenedFixture({ prior, routes, api, check }) {
  const { pr, runs, jobs } = prior;
  const [ci, feedback] = runs;
  const at = (time) => pr.created_at + 'T' + time + 'Z';
  const title = 'PR #' + pr.number + ' · ';
  Object.assign(ci, {
    workflow_id: 10,
    run_number: 503,
    display_title: 'CI · ' + title + 'feature/example → dev · example',
    created_at: at('22:21:29'),
  });
  Object.assign(feedback, {
    display_title: 'Feedback · ' + title + 'reopened · example',
    created_at: at('22:21:28'),
  });
  const cancelled = {
    ...ci,
    id: ci.id - 2,
    run_number: 502,
    created_at: at('22:15:35'),
    updated_at: at('22:20:39'),
    conclusion: 'cancelled',
  };
  const original = {
    ...feedback,
    id: ci.id - 1,
    display_title: 'Feedback · ' + title + 'synchronize · example',
    created_at: at('22:15:34'),
  };
  runs.push(cancelled, original);
  const history = routes.get('actions/runs?event=pull_request&head_sha=' + pr.head.sha + '&per_page=100');
  history.total_count = runs.length;
  const reopen = { event: 'reopened', created_at: at('22:21:26') };
  routes.set('issues/' + pr.number + '/events?per_page=100', [reopen]);
  const job = (name) => jobs.find((item) => item.name === name);
  job('distribution / pack').steps = [{ name: 'Build the allowlisted archive', conclusion: 'success' }];
  for (const item of jobs) {
    if (item.name.startsWith('distribution / lifecycle') && !item.steps.length)
      item.steps = [{ name: 'Exercise installed CLI with isolated client homes', conclusion: 'success' }];
  }
  return { prior, api, check, ci, feedback, cancelled, original, history, reopen, job };
}
