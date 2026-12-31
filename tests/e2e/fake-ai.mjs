/** A tiny OpenAI-compatible server so AI flows are testable without a key. */
import { createServer } from "node:http";

const RESUME = {
  firstName: "Imported",
  lastName: "Person",
  email: "imported@example.test",
  phone: "555 0100",
  address: "Manila",
  jobTitle: "Electrician",
  summary: "Licensed electrician.",
  skills: "Wiring, Safety",
  certifications: "",
  experience: [{ company: "Volt & Co", role: "Electrician", date: "2020", description: "Wired <new> sites" }],
  education: [{ school: "TESDA", degree: "NC II", date: "2019" }],
};

createServer((request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    if (request.method !== "POST") return response.end("ok");
    const properties = JSON.parse(body).response_format?.json_schema.schema.properties ?? {};
    const content = properties.score
      ? JSON.stringify({ score: 82, recommendations: ["Add one measurable result."] })
      : properties.firstName
        ? JSON.stringify(RESUME)
        : "• Led the morning shift\n• Trained new staff";
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
}).listen(Number(process.env.FAKE_AI_PORT ?? 54330));
