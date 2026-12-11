
const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  };
  console.log(data.name, data.email, data.password);

  try {
    const response = await fetch(
      "https://backend-v8t8.onrender.com/api/register",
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
 function redirection(){
        // let uN = localStorage.getItem("Username")
        // let email = localStorage.getItem("Email")
        // let password = localStorage.getItem("Password")
        // let Cpassword = localStorage.getItem("Cpassword")
        // if(uN&&email&&password&&Cpassword){
            window.location.assign("./login.html")
        // }
    }