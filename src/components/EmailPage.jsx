import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supaBaseClient";
import QuoteBackend from "./QuoteBackend";

function EmailPage() {
  const [emailList, setEmailList] = useState([]);
  const [quoteOptions, setQuoteOptions] = useState({
    lengthOfSidesArray: [14],
    blackMattOption: false,
    screwType: false,
    email: "",
  });
  const [expandQuote, setExpandQuote] = useState(false);

  useEffect(() => {
    async function fetchData() {
      let { data: emaildata, error } = await supabase
        .from("customerInformation")
        .select("*");
      setEmailList(emaildata.reverse());
    }
    fetchData();
  }, []);

  function setQuotationData(railingSize, spiotMattOption, email, screw_option) {
    setQuoteOptions({
      lengthOfSidesArray: railingSize,
      blackMattOption: spiotMattOption,
      screwType: screw_option,
      email: email,
    });

    setExpandQuote(true);
  }

  return (
    <div className="p-8">
      <div>
        {expandQuote && (
          <div className="absolute w-5/6 top-0 bg-white ">
            <div>
              <div
                className="text-2xl bg-red-100 hover:bg-red-300 hover:text-red-100 font-bold text-red-500 text-center rounded border border-red-500 cursor-pointer"
                onClick={() => setExpandQuote(false)}
              >
                Close Quotation
              </div>
            </div>
            <div className="w-full">
              <QuoteBackend
                lengthOfSidesArray={quoteOptions.lengthOfSidesArray}
                blackMattOption={quoteOptions.blackMattOption}
                screwType={quoteOptions.screwType}
                email={quoteOptions.email}
              />
            </div>
            <div
              className=" mt-8 bg-red-100 hover:bg-red-300 hover:text-red-100 text-2xl font-bold text-red-500 text-center rounded border border-red-500 cursor-pointer"
              onClick={() => setExpandQuote(false)}
            >
              Close Quotation
            </div>
          </div>
        )}
      </div>

      {!expandQuote && (
        <div>
          <div className="text-xl text-center font-bold bg-blue-500 text-white p-4 ">
            {" "}
            Customer Quote Requests{" "}
          </div>
          <table className="mt-4 w-full text-base text-left text-gray-500 dark:text-gray-400">
            <thead className="text-base text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="py-3 px-6">id</th>
                <th className="py-3 px-6">email</th>
                <th className="py-3 px-6">Quotation </th>
                <th className="py-3 px-6">Black Matt </th>
                <th className="py-3 px-6">Screw Opt </th>
                <th className="py-3 px-6">Expand </th>
              </tr>
            </thead>
            <tbody>
              {emailList.map(
                ({ id, email, sizes, matt_option, screw_option }) => {
                  return (
                    <tr
                      key={id}
                      className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                    >
                      <td className="py-4 md:px-6">{id}</td>
                      <td className="py-4 md:px-6">{email}</td>
                      <td className="py-4 md:px-6 flex flex-wrap">
                        {sizes.map((size, index) => (
                          <div key={index}>
                            Side {index + 1} - {size}" {", "}
                          </div>
                        ))}
                      </td>
                      <td className="py-4 md:px-6 ">
                        {matt_option ? "Matt" : "Satin"}
                      </td>
                      <td>{screw_option ? "Concrete" : "Wood"}</td>
                      <td
                        className="py-4 md:px-6 cursor-pointer text-blue-500 "
                        onClick={() =>
                          setQuotationData(
                            sizes,
                            matt_option,
                            email,
                            screw_option
                          )
                        }
                      >
                        Expand
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EmailPage;
