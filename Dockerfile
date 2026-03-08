# ─── Stage 1: Test Runner ────────────────────────────────────────────────────
FROM node:20-alpine AS test

WORKDIR /app
COPY . .

# Run tests during the build so a failing test breaks the image build
RUN node --test tests/quiz.test.js


# ─── Stage 2: Production Image ───────────────────────────────────────────────
FROM nginx:1.27-alpine AS production

LABEL org.opencontainers.image.title="DevQuiz"
LABEL org.opencontainers.image.description="GitHub Actions demo web app"

# Remove the default nginx welcome page
RUN rm -rf /usr/share/nginx/html/*

# Copy the static site
COPY index.html style.css app.js /usr/share/nginx/html/

# Simple custom nginx config — serves on port 80
RUN printf 'server {\n\
  listen 80;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / { try_files $uri $uri/ /index.html; }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80

# Validate nginx config at build time
RUN nginx -t

CMD ["nginx", "-g", "daemon off;"]
