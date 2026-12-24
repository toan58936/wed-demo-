#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v dev_pass="$DEV_DB_PASSWORD" \
  -v test_pass="$TEST_DB_PASSWORD" <<-'EOSQL'
  CREATE ROLE web_dev WITH LOGIN PASSWORD :'dev_pass' CREATEDB;
  CREATE ROLE web_test WITH LOGIN PASSWORD :'test_pass';

  CREATE DATABASE jobs_dev OWNER web_dev;
  CREATE DATABASE jobs_test OWNER web_test;

  REVOKE ALL ON DATABASE jobs_dev FROM PUBLIC;
  REVOKE ALL ON DATABASE jobs_test FROM PUBLIC;
  GRANT CONNECT, TEMPORARY ON DATABASE jobs_dev TO web_dev;
  GRANT CONNECT, TEMPORARY ON DATABASE jobs_test TO web_test;
EOSQL
