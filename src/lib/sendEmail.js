async function sendEmailMsg() {
  const rawResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.REACT_APP_SENDGRID_API_KEY}`,
    },
    data: JSON.stringify({ a: 1, b: "Textual content" }),
  });
  const content = await rawResponse.json();

  console.log(content);
}

export default sendEmailMsg;
