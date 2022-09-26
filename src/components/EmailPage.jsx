import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supaBaseClient";

function EmailPage() {
  const [emailList, setEmailList] = useState([]);

  useEffect(() => {
    async function fetchData() {
      let { data: emaildata, error } = await supabase
        .from("customerInformation")
        .select("*");
      setEmailList(emaildata);
    }
    fetchData();
  }, []);
  return (
    <div className="p-4">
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
          </tr>
        </thead>
        <tbody>
          {emailList.map(({ id, email, sizes }) => {
            return (
              <tr
                key={id}
                className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
              >
                <td className="py-4 md:px-6">{id}</td>
                <td className="py-4 md:px-6">{email}</td>
                <td className="py-4 md:px-6">{sizes}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default EmailPage;
