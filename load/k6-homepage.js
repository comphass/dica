import http from 'k6/http';
import { check, sleep } from 'k6';

const VUS = Number(__ENV.VUS || 100);
const HOLD = __ENV.DURATION || '60s';
const BASE_URL = (__ENV.BASE_URL || 'https://dica.comphass.com.br').replace(/\/$/, '');

export const options = {
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(95)', 'p(99)'],
  stages: [
    { duration: '15s', target: VUS },
    { duration: HOLD, target: VUS },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/`, {
    tags: { name: 'homepage' },
    redirects: 3,
  });
  check(res, {
    'status 200': (r) => r.status === 200,
  });
  sleep(1);
}
