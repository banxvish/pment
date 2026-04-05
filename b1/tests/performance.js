import autocannon from 'autocannon';
import generateToken from '../utils/generateToken.js';

async function run() {
  const token = generateToken({ id: 1, role: 'student', email: 'load@test.com' });

  const instance = autocannon({
    url: 'http://localhost:5000/api/ai/analyze',
    connections: 20,
    pipelining: 1,
    duration: 10,
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  }, (err, result) => {
    if(err) console.error(err);
    console.log(`\n============ PERF RESULTS ============`);
    console.log(`Total Requests Sent : ${result.requests.total}`);
    console.log(`Average Latency     : ${result.latency.average} ms`);
    console.log(`Timeouts            : ${result.timeouts}`);
    console.log(`5xx Errors          : ${result['5xx']}`);
    console.log(`======================================\n`);
    process.exit(0);
  });

  autocannon.track(instance, { renderProgressBar: true });
}

run();
