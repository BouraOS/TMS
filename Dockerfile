FROM node:18.13.0-alpine as builder

WORKDIR /app

COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the Angular app
RUN npm run build --prod

# Stage 2: Serve the Angular app
FROM nginx:alpine

# Copy the build output to the Nginx HTML directory
COPY --from=builder /app/dist/tms-frontend/browser /usr/share/nginx/html
COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Command to run the Angular app
CMD ["nginx", "-g", "daemon off;"]
