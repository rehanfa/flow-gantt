#!/bin/bash
cd "$(dirname "$0")"
npm run test:smoke > /tmp/flow-gantt-smoke-out.txt 2>&1
echo EXIT:$? >> /tmp/flow-gantt-smoke-out.txt
echo DONE >> /tmp/flow-gantt-smoke-out.txt
