import { describe, expect, it } from "vitest";
import { resumePayloadSchema } from "@/lib/validation";

const photo = "data:image/jpeg;base64," + "A".repeat(200_000);

describe("resumePayloadSchema", () => {
  it("keeps the profile photo and its placement", () => {
    const parsed = resumePayloadSchema.parse({
      theme: { layout: "classic", profileImage: photo, imagePosX: 10, imagePosY: 20, imageWidth: 120 },
    });
    expect(parsed.theme).toMatchObject({ profileImage: photo, imagePosX: 10, imagePosY: 20, imageWidth: 120 });
  });
  it("accepts a removed photo", () => {
    expect(resumePayloadSchema.parse({ theme: { profileImage: null } }).theme).toEqual({ profileImage: null });
  });
  it.each(["https://evil.test/x.png", "data:image/svg+xml;base64,AAAA", 'data:image/png;base64,AA" onerror="x'])(
    "rejects %j as a photo",
    (profileImage) => expect(resumePayloadSchema.safeParse({ theme: { profileImage } }).success).toBe(false)
  );
  it("strips markup from contact fields, which the preview renders as HTML", () => {
    const parsed = resumePayloadSchema.parse({
      email: "a@b.co<img src=x onerror=alert(1)>",
      phone: "<script>x</script>123",
      address: "Naic",
    });
    expect(parsed).toMatchObject({ email: "a@b.co", phone: "123", address: "Naic" });
  });
});
