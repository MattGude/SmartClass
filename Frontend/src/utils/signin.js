// Function for login modal for connecting to backend of legin verification
export async function signIn(email, password) {
  const response = await fetch(
    "https://sddec25-10.ece.iastate.edu:8080/api/auth/login/professor",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    }
  );

  if (!response.ok) {
    throw new Error("Login failed");
  }
  console.log(response);

  return await response.json();
}
