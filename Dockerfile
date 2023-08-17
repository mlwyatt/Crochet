# Development dockerfile
FROM ruby:2.6.6

# https://unix.stackexchange.com/a/212214/453530
RUN curl -sL https://deb.nodesource.com/setup_16.x | bash - && \
    wget -qO- https://dl.yarnpkg.com/debian/pubkey.gpg | apt-key add - && \
    echo "deb https://dl.yarnpkg.com/debian/ stable main" | tee /etc/apt/sources.list.d/yarn.list && \
    apt-get update && apt-get install -y \
    build-essential \
    curl \
    libpq-dev \
    nodejs \
    pdftk \
    vim \
    htop \
    yarn

ENV APP_PATH="Crochet"
WORKDIR /$APP_PATH

COPY package.json /$APP_PATH
COPY yarn.lock /$APP_PATH

ENV LOCK_PATH="Locks"
RUN yarn install
RUN mkdir -p /$LOCK_PATH
RUN mv yarn.lock /$LOCK_PATH/

COPY Gemfile /$APP_PATH
COPY Gemfile.lock /$APP_PATH

ENV BUNDLER_VERSION 2.3.18

RUN gem install bundler -v $BUNDLER_VERSION
RUN bundle install
RUN mv Gemfile.lock /$LOCK_PATH/

# Remove any tmp/pids/server.pid with every container start up
COPY entrypoint.sh /$APP_PATH
RUN cp /$APP_PATH/entrypoint.sh /usr/bin/
RUN chmod +x /usr/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]

CMD rails s -b 0.0.0.0
