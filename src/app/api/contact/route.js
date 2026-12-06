import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { rateLimit } from "@/utils/rate-limiter";
import { validateRecaptcha } from "@/utils/recaptcha";
import { sanitizeInput } from "@/utils/sanitize";

const MAX_NAME = 200;
const MAX_EMAIL = 320;
const MAX_MESSAGE = 5000;
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.USER_EMAIL,
      pass: process.env.USER_EMAIL_APP_PASSWORD,
    },
  });

// Strip CR/LF so user input can never inject mail headers.
const singleLine = (value) => String(value).replace(/[\r\n]+/g, " ").trim();

const sendEmail = async (name, email, message) => {
  const transporter = createTransporter();

  const safeName = sanitizeInput(name);
  const safeEmail = sanitizeInput(email);
  const safeMessage = sanitizeInput(message).replace(/\r?\n/g, "<br>");

  try {
    await transporter.sendMail({
      from: process.env.USER_EMAIL,
      to: process.env.RECIPIENT_EMAIL,
      subject: `New Contact Form Submission from ${singleLine(name)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Message:</strong></p>
          <p>${safeMessage}</p>
        </div>
      `,
      replyTo: singleLine(email),
    });
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

export async function POST(request) {
  try {
    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();

    const { success } = await rateLimit(ip);
    if (!success) {
      return NextResponse.json(
        { message: "Έχετε στείλει πολλά μηνύματα. Παρακαλώ δοκιμάστε αργότερα." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const { name, email, message, recaptchaToken } = body || {};

    if (
      typeof name !== "string" || typeof email !== "string" || typeof message !== "string" ||
      !name.trim() || !email.trim() || !message.trim()
    ) {
      return NextResponse.json({ message: "Όλα τα πεδία είναι υποχρεωτικά" }, { status: 400 });
    }

    if (
      name.length > MAX_NAME || email.length > MAX_EMAIL || message.length > MAX_MESSAGE ||
      !EMAIL_RE.test(email.trim())
    ) {
      return NextResponse.json({ message: "Μη έγκυρα στοιχεία φόρμας." }, { status: 400 });
    }

    const recaptchaValid = await validateRecaptcha(recaptchaToken);
    if (!recaptchaValid) {
      return NextResponse.json(
        { message: "Αποτυχία επαλήθευσης. Παρακαλώ δοκιμάστε ξανά." },
        { status: 400 }
      );
    }

    const emailSent = await sendEmail(name.trim(), email.trim(), message.trim());
    if (!emailSent) {
      return NextResponse.json(
        { message: "Προέκυψε σφάλμα κατά την αποστολή του μηνύματος." },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Το μήνυμά σας στάλθηκε με επιτυχία!" }, { status: 200 });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json({ message: "Προέκυψε ένα σφάλμα. Παρακαλώ δοκιμάστε ξανά." }, { status: 500 });
  }
}
