
const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value
  };
  console.log(name, email);

  try {
    const response = await fetch(
      "http://localhost:3000/api/submit",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      }
    );

    const result = await response.json();
    alert(result.message);

  } catch (error) {
    console.log(error)
  }
});
