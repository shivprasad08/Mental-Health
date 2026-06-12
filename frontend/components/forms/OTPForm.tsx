"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Role, getMockName, getMockProfile } from "@/lib/mockAuth";

export function OTPForm() {
  const t = useTranslations("auth.login");
  const router = useRouter();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("+91");
  const [role, setRole] = useState<Role>("patient");
  const [phoneError, setPhoneError] = useState("");

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  function validatePhone(number: string) {
    return /^\+91\d{10}$/.test(number);
  }

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setPhoneError("");
    
    if (!validatePhone(phone)) {
      setPhoneError("Phone number must be 10 digits after +91");
      return;
    }

    // Store temporarily in localStorage as requested
    localStorage.setItem("saathi_pending_auth", JSON.stringify({ phone, role }));
    
    setStep("otp");
    setResendMessage("");
    setOtp(["", "", "", ""]);
    
    setTimeout(() => {
      boxes.current[0]?.focus();
    }, 50);
  }

  function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setOtpError("");
    setIsSubmitting(true);

    const enteredOtp = otp.join("");
    
    setTimeout(() => {
      setIsSubmitting(false);
      if (enteredOtp !== "1234") {
        setOtpError("Incorrect OTP. Try 1234");
        return;
      }

      // Success logic
      const authObj = {
        phone,
        role,
        name: getMockName(role),
        isAuthenticated: true,
        loginTime: Date.now(),
      };
      
      localStorage.setItem("saathi_auth", JSON.stringify(authObj));
      localStorage.setItem("saathi_user_profile", JSON.stringify(getMockProfile(role)));
      
      // Redirect based on role
      if (role === "patient") router.push("/dashboard");
      else if (role === "asha_worker") router.push("/asha/dashboard");
      else if (role === "doctor") router.push("/doctor/dashboard");
      else router.push("/dashboard");
      
    }, 1000); // 1 sec delay
  }

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    
    if (digit && index < 3) {
      boxes.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      boxes.current[index - 1]?.focus();
    }
  }

  if (step === "otp") {
    return (
      <form className="space-y-5" onSubmit={handleVerifyOtp}>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Enter OTP</h2>
          <p className="text-sm text-muted-foreground">Sent to {phone}</p>
          <div className="text-sm text-green-600 font-medium mb-4">OTP sent to {phone}</div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-center gap-3">
            {otp.map((digit, index) => (
              <Input
                key={index}
                ref={(node) => { boxes.current[index] = node; }}
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                className="w-12 h-12 px-0 text-center text-xl font-bold rounded-lg border focus:ring-2 focus:ring-teal-500"
              />
            ))}
          </div>
          
          {otpError && <p className="text-sm text-red-500 text-center">{otpError}</p>}
          
          <Button className="w-full mt-4" type="submit" disabled={isSubmitting || otp.join("").length < 4}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Verify OTP
          </Button>

          <div className="flex flex-col items-center gap-2 mt-4 text-sm">
            <button 
              type="button" 
              className="text-teal-600 font-medium hover:underline"
              onClick={() => {
                setResendMessage("OTP resent");
                setTimeout(() => setResendMessage(""), 3000);
              }}
            >
              Resend OTP
            </button>
            {resendMessage && <span className="text-green-600">{resendMessage}</span>}
            
            <button 
              type="button" 
              className="text-muted-foreground hover:underline"
              onClick={() => setStep("phone")}
            >
              Change number
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSendOtp}>
      <div className="space-y-2">
        <label className="text-sm font-semibold" htmlFor="phone">Phone Number</label>
        <Input 
          id="phone" 
          inputMode="tel" 
          autoComplete="tel" 
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91"
        />
        {phoneError && <p className="text-sm text-red-500">{phoneError}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold" htmlFor="role">Select Role</label>
        <select 
          id="role" 
          className="h-11 w-full rounded-lg border bg-white px-3 dark:bg-card focus:ring-2 focus:ring-teal-500"
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
        >
          <option value="patient">Patient</option>
          <option value="asha_worker">ASHA Worker</option>
          <option value="doctor">Doctor</option>
        </select>
      </div>

      <Button className="w-full" type="submit">
        Send OTP
      </Button>
    </form>
  );
}
