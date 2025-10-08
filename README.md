# SEO Clarity

SEO Clarity is a web application built with Next.js, Firebase, and Google's Gemini models that helps you analyze your website's SEO performance. It provides detailed reports, actionable recommendations, and AI-powered explanations to demystify complex SEO jargon.

## Features

- **Comprehensive SEO Analysis**: Leverages the Google PageSpeed Insights API to analyze your website's performance, accessibility, best practices, and SEO for both mobile and desktop.
- **AI-Powered Explanations**: Uses Google's Gemini model via Genkit to simplify complex SEO recommendations into easy-to-understand language.
- **User Authentication**: Secure sign-up and login for users with Firebase Authentication (Google & Email/Password).
- **Usage-Based Tiers**: Implements a tier-based system (Free, Basic, Pro, Enterprise) to manage daily limits for analyses and AI explanations.
- **Persistent Analysis Reports**: Stores a summary of all past analyses and a complete report of the most recent analysis in Firestore, so users can track their progress and revisit recommendations.
- **Interactive Dashboard**: A user dashboard to view daily usage, see the latest full report, and browse analysis history.
- **Modern Tech Stack**: Built with Next.js App Router, React Server Components, ShadCN UI, Tailwind CSS, and Firebase.

## Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

- Node.js (v18 or later)
- npm (or yarn/pnpm)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Configuration

1.  **Create an environment file:**
    Create a file named `.env` in the root of the project and add your Google PageSpeed Insights API key. You can obtain a key from the [Google Cloud Console](https://developers.google.com/speed/docs/insights/v5/get-started).

    ```.env
    GOOGLE_PAGESPEED_API_KEY="YOUR_API_KEY_HERE"
    ```
    *Note: This key is required for the URL analysis feature to work.*

2.  **Firebase Setup**:
    This project is pre-configured to connect to a Firebase project. The configuration is in `src/firebase/config.ts`. For local development, the application will use these settings. To connect to your own Firebase project, you would update this file with your project's Firebase configuration.

### Running the Application

You need to run two separate processes for the application to work fully: the Next.js frontend and the Genkit AI flows.

1.  **Run the Next.js Development Server:**
    Open a terminal and run:
    ```bash
    npm run dev
    ```
    This will start the Next.js application, typically available at `http://localhost:9002`.

2.  **Run the Genkit Development Server:**
    Open a *second* terminal and run:
    ```bash
    npm run genkit:dev
    ```
    This starts the Genkit server, which makes the AI-powered features (like `simplifySEOExplanations`) available to the Next.js application.

Once both servers are running, you can open your browser to `http://localhost:9002` to use the application.
