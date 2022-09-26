import React, { useState, useEffect } from "react";
import Configure from "./Configure";
import { supabase } from "../lib/supaBaseClient";
import Auth from "../lib/auth";

function Backend() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const session = supabase.auth.session();
    setUser(session?.user ?? null);

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user;
        setUser(currentUser ?? null);
      }
    );

    return () => {
      authListener?.unsubscribe();
    };
  }, [user]);

  return <>{!user ? <Auth /> : <Configure />}</>;
}

export default Backend;
