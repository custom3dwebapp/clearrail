import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supaBaseClient";
import EmailPage from "./EmailPage";

function EditBlock({
  editForm,
  setEditForm,
  setEditFormPopup,
  setRefreshToken,
}) {
  function changeItems(key, value) {
    setEditForm({ ...editForm, [key]: value });
  }

  async function SaveItems() {
    const { data, error } = await supabase
      .from("clearrailpricing")
      .insert([{ ...editForm }], { upsert: true });
    if (data) {
      setRefreshToken((state) => !state);
    }
    setEditFormPopup((state) => !state);
  }

  return (
    <div className="fixed  w-full h-full top-0 left-0 shadow flex transition delay-100">
      <div className="w-full sm:w-1/2 opacity-5"></div>
      <div className="w-full sm:w-1/2 bg-gray-100 p-4 shadow min-w-56">
        <div
          className="cursor-pointer w-8 h-8 rounded-full bg-gray-400 hover:bg-gray-300 text-white flex justify-center items-center my-4"
          onClick={() => setEditFormPopup((state) => !state)}
        >
          {">>"}
        </div>
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300">
            Item Name
          </label>
          <input
            type="text"
            value={editForm.itemName || ""}
            onChange={(e) => changeItems("itemName", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div>
          <label>No of items used per glass panel</label>
          <input
            type="number"
            value={editForm.perGlassPanel || 0}
            onChange={(e) => changeItems("perGlassPanel", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div>
          <label>Item Cost</label>
          <input
            type="number"
            step="0.01"
            value={editForm.cost || 0}
            onChange={(e) => changeItems("cost", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div className="flex justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold mt-4 py-2 px-4 rounded"
            onClick={SaveItems}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Configure() {
  const [pricing, setPricing] = useState();
  const [editFormPopup, setEditFormPopup] = useState(false);
  const [refreshToken, setRefreshToken] = useState(true);
  const [editForm, setEditForm] = useState({
    id: "",
    itemName: "",
    perGlassPanel: 0,
    cost: 0,
  });

  useEffect(() => {
    async function fetchData() {
      let { data: clearrailpricing, error } = await supabase
        .from("clearrailpricing")
        .select("*");
      setPricing(clearrailpricing);
    }
    fetchData();
  }, [refreshToken]);

  function setEditFormItems(id, item, perGlassPanel, cost) {
    setEditFormPopup((state) => !state);
    setEditForm({
      id: id,
      itemName: item,
      perGlassPanel: perGlassPanel,
      cost: cost,
    });
  }

  return (
    <div>
      <div className="px-8 m-8 md:mx-48 shadow bg-gray-100 py-8 dark:bg-gray-800">
        <div className="pt-4 ">
          <h1 className="text-2xl mt-16 font-bold text-center p-2 bg-blue-500 text-white">
            Clearrail calculator setup dashboard
          </h1>
        </div>
        <table className="mt-4 w-full text-base text-left text-gray-500 dark:text-gray-400">
          <thead className="text-base text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="py-3 px-6">Item</th>
              <th className="py-3 px-6">Nos. per Glass Panel</th>
              <th className="py-3 px-6">Cost ($) </th>
              <th className="py-3 px-6">Edit</th>
            </tr>
          </thead>

          {pricing && (
            <tbody>
              {pricing.map(({ id, itemName, cost, perGlassPanel }) => (
                <tr
                  key={id}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="py-4 md:px-6">{itemName}</td>
                  <td className="py-4 md:px-6">{perGlassPanel}</td>

                  <td className="py-4 md:px-6">{cost}</td>
                  <td
                    className="py-4 md:px-6 cursor-pointer hover:text-gray-600"
                    onClick={() =>
                      setEditFormItems(id, itemName, perGlassPanel, cost)
                    }
                  >
                    ✎
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {editFormPopup && (
          <EditBlock
            editForm={editForm}
            setEditForm={setEditForm}
            setEditFormPopup={setEditFormPopup}
            setRefreshToken={setRefreshToken}
          />
        )}
        <div className="flex justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold mt-4 py-2 px-4 rounded"
            onClick={() => setEditFormPopup((state) => !state)}
          >
            Add New Items
          </button>
        </div>
      </div>
      <div>
        <EmailPage />
      </div>
    </div>
  );
}

export default Configure;
