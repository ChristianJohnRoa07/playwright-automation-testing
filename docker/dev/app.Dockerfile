FROM node:24

# Remove default user "node" from node base image
RUN userdel -r node

ARG DEV_CONTAINER_UID
ARG DEV_CONTAINER_GID

ENV USER_HOME="/home/dev"
ENV APP_HOME="/home/dev/code"

# Set Playwright browser install location to a shared directory
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Setup the dev environment
WORKDIR ${USER_HOME}

RUN addgroup --gid ${DEV_CONTAINER_GID} devgroup
RUN adduser --uid ${DEV_CONTAINER_UID} --gid ${DEV_CONTAINER_GID} --disabled-password --shell /bin/bash --home /home/dev dev
RUN mkdir -p .ssh && chmod 700 .ssh

# Copy user config files with correct ownership
COPY --chown=dev:devgroup ./.devcontainer/.bash_history .bash_history
RUN chmod 600 .bash_history
COPY --chown=dev:devgroup ./.devcontainer/.bashrc .bashrc

# Update apt repositories first, then run install-deps with SSL bypass flag
RUN apt-get update && \
    npm install -g playwright && \
    NODE_TLS_REJECT_UNAUTHORIZED=0 npx playwright install-deps && \
    rm -rf /var/lib/apt/lists/*

# Pre-create node_modules and assign dev ownership prior to volume mount
RUN mkdir -p /ms-playwright ${APP_HOME}/node_modules && \
    chown -R dev:devgroup /ms-playwright ${APP_HOME} ${USER_HOME}

# Copy entrypoint script
COPY --chown=dev:devgroup ./docker/dev/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Setup app directory and switch user
WORKDIR ${APP_HOME}
USER dev

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["sleep", "infinity"]