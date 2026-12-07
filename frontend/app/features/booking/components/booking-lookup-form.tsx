import { useState, type FormEvent } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { LookupRequest } from "../types/booking.types";
export function BookingLookupForm({
  pending,
  onLookup,
}: {
  pending: boolean;
  onLookup: (value: LookupRequest) => void;
}) {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const booking_code = code.trim().toUpperCase();
    const normalized = phone.trim();
    if (!/^[A-Z0-9]{8}$/.test(booking_code)) {
      setError("Enter your eight-character booking code.");
      return;
    }
    if (!/^\+?\d{7,15}$/.test(normalized)) {
      setError("Enter a valid phone number.");
      return;
    }
    setError("");
    onLookup({ booking_code, phone: normalized });
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="booking-code" className="text-sm font-medium">
          Booking code
        </label>
        <Input
          id="booking-code"
          className="w-full uppercase"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="K7M9X2P4"
          maxLength={8}
          required
          disabled={pending}
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="booking-phone" className="text-sm font-medium">
          Phone number
        </label>
        <Input
          id="booking-phone"
          className="w-full"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Registered phone number"
          required
          disabled={pending}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger-text">
          {error}
        </p>
      )}
      <Button type="submit" isLoading={pending} className="w-full">
        Find booking
      </Button>
    </form>
  );
}
