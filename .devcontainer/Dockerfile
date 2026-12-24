FROM mcr.microsoft.com/devcontainers/java:1-17-bookworm

# The base image ships a Yarn apt source whose signing key is not trusted, which makes every apt-get update fail,
# including the one inside the Docker-in-Docker feature. The project uses Yarn from the Node feature, not from apt.
RUN rm -f /etc/apt/sources.list.d/yarn.list
