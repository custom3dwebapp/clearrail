import QuoteEmailTemplate from "../components/QuoteEmailTemplate";

export async function sendData(email, lengthOfSidesArray, blackMattOption) {
  //save data in database

  const { data, error } = await supabase.from("customerInformation").insert([
    {
      email: email,
      sizes: lengthOfSidesArray,
      matt_option: blackMattOption,
    },
  ]);

  if (data) {
    setQuotationSent(true);
  }

  if (error) {
    console.log(error);
  }

  const { emailData, emailError } = await emailjs.send(
    "service_pyy295z",
    "template_1shhtro",
    {
      from_email: email,
      message: ` ${ReactDOMServer.renderToStaticMarkup(
        <html>
          <body>
            <QuoteEmailTemplate
              lengthOfSidesArray={lengthOfSidesArray}
              blackMattOption={blackMattOption}
              email={email}
              glassPanelCost={glassPanelCost}
              spigotsCost={spigotsCost}
              fastnerCost={fastnerCost}
            />
          </body>
        </html>
      )}`,
    },
    process.env.REACT_APP_EMAILJS_PUBLIC_KEY
  );

  if (emailData) {
    console.log(emailData.text);
  }

  if (emailError) {
    console.log(emailError.text);
  }
  // //end send email
}
