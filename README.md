# TMS Frontend Project

This README provides instructions for setting up and running the TMS Frontend project.

## Prerequisites

Before you begin, ensure you have the following installed:

- **VSCode Editor**
- **Git CLI**
- **GitLab Account**
- **Access to Group TMS**
- **Node.js Version**: ^18.13.0
- **NPM Version**: ^8.19.3

## Project Specifications

- **Framework**: Angular CLI ^17.3.8
- **Third-Party Libraries**:
  - `primeicons` ^7.0.0
  - `primeng` ^17.18.4

## Setup Instructions

Follow these steps to set up and run the project:

1. **Access GitLab Account**

   - Log in to your GitLab account.

2. **Navigate to TMS Group**

   - Go to the TMS Group and select the `tms-frontend` project.

3. **Clone the Repository**

   - Clone the repository using the following command:
     ```bash
     git clone http://gitlab.itroad.ma/tms/tms-frontend.git
     ```

4. **Checkout to Develop Branch**

   - Navigate to the project directory:
     ```bash
     cd tms-frontend
     ```
   - Checkout to the `develop` branch:
     ```bash
     git checkout develop
     ```

5. **Pull Latest Changes**

   - Pull any new changes from the remote repository:
     ```bash
     git pull
     ```

6. **Create a New Branch**

   - Create a new branch from the `develop` branch:
     ```bash
     git checkout -b your-branch-name
     ```

7. **Install Dependencies**

   - Install the necessary dependencies:
     ```bash
     npm install
     ```

8. **Run the Project**

   - Serve the project locally to see it live in your browser:

     Development environment

     ```bash
     npm run start:dev
     ```

     Production environment

     ```bash
     npm run start:prod
     ```

## Additional Notes

- Ensure you have the necessary permissions to access the TMS Group and the `tms-frontend` project.
- Follow the Angular CLI documentation for any additional commands or configurations: [Angular CLI](https://angular.io/cli).

By following these steps, you should be able to set up and run the TMS Frontend project successfully. If you encounter any issues, please refer to the project's documentation or contact the project maintainers.
