#!/bin/bash
set -e

# Remove a potentially pre-existing server.pid for Rails.
rm -f /$APP_PATH/tmp/pids/server.pid

# Update host Gemfile.lock on startup. Otherwise, the Gemfile.lock won't get updated on GH
cp /$LOCK_PATH/* /$APP_PATH/

bundle config set force_ruby_platform true
bundle install

# run passed commands
exec "$@"
