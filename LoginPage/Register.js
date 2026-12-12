
const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  };

  try {
    const response = await fetch(
      `${window.API_BASE_URL}/register`,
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