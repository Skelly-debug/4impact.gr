# 4Impact.gr 🌐

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

Welcome to the **4Impact.gr** repository! This project is a modern, feature-rich website built for **4Impact**, a Greek communications startup. The website is designed to showcase the company's services, provide a seamless user experience, and include advanced functionalities like an admin dashboard, secure forms, and dynamic content management.

---

## 🚀 Live Website

Check out the website hosted on Vercel:  
👉 [4impact.gr](https://4impact.gr)

---

## ✨ Features

- **Modern UI/UX**: Clean and responsive design powered by **TailwindCSS**.
- **Dynamic Content**: News-like article pages with easy content updates.
- **Admin Dashboard**: A secure dashboard for managing website content.
- **Animated Elements**: Engaging animations to enhance user experience.
- **Secure Forms**: Contact and communication forms with robust security measures.
- **SQL Database**: Efficient data storage and retrieval (currently being implemented).
- **Deployed with Vercel**: Fast and reliable hosting for Next.js applications.

---

## 🛠️ Technologies Used

- **Frontend**: 
  - Next.js (React framework)
  - TailwindCSS (utility-first CSS framework)
- **Backend**: 
  - SQL Database (for data management)
- **Deployment**: 
  - Vercel (for seamless hosting and CI/CD)

---

## 🚀 Getting Started

To run this project locally, follow these steps:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Skelly-debug/4impact.gr.git
   cd 4impact.gr
   ```
2. **Install dependencies**:
  ```bash
    npm install
  ```
3. **Set up environment variables**:
  - Copy `.env.example` to `.env.local` and fill in the values (see [Environment variables](#-environment-variables)).

4. **Run the development server**:
   ```bash
   npm run dev
   ```
5. **Open your browser**:
   Visit http://localhost:3000 to view the website.

---

## 🔑 Environment variables

Names only are listed in `.env.example`; never commit real values.

| Variable | Used for |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Admin login (`/auth`) |
| `NEXTAUTH_SECRET` | Signs the admin session JWT |
| `NEXTAUTH_URL` | Public site URL for NextAuth (needed outside Vercel) |
| `POSTGRES_URL` | Postgres connection used by `@vercel/postgres` (articles, analytics) |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA v3 site key (browser) |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 secret key (contact form verification) |
| `USER_EMAIL`, `USER_EMAIL_APP_PASSWORD` | Gmail account and app password that send contact emails |
| `RECIPIENT_EMAIL` | Inbox that receives contact form messages |
| `GA_PROPERTY_ID` | Numeric GA4 property id for the admin analytics panel |
| `GA_CLIENT_EMAIL`, `GA_PRIVATE_KEY` | GA4 service account credentials (or use the next variable) |
| `GA_SERVICE_ACCOUNT_JSON` | Whole service-account JSON key as one string (alternative to the two above) |

---

## 🔒 Security

This project prioritizes security with:

- Secure form submissions.
- Protected admin dashboard access.
- Best practices for database management.

---

## 🙌 Acknowledgments

- Next.js and Vercel for providing an excellent framework and hosting platform.
- TailwindCSS for making styling a breeze.
- 4Impact for the opportunity to work on this exciting project.

---

Made with ❤️ by **Skelly**
