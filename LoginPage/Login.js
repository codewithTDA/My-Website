// const login = document.getElementById("login");
// login.onclick = (e) => {
//     e.preventDefault();
//     e.stopPropagation()
//   // const usernameAddress = document.getElementById("username").value;
//   const usernameAddress = document.getElementById("username").value;
//   const passwordAddress = document.getElementById("password").value;
//   const getUser = localStorage.getItem("Name");
//   const getPass = localStorage.getItem("Password");
//   let done = localStorage.getItem('Done');


// //   if (usernameAddress == "" && passwordAddress == "") {
// //     swal("Input field has no value");
// //   } else {
// //     if (usernameAddress == getUser && passwordAddress == getPass) {
// //       swal(`Login successfull, hi ${usernameAddress}`);
// //     } else {
// //       swal("Something is wrong");
// //     }
// //   }
//   if (usernameAddress == "" && passwordAddress == "") {
//     // swal("Input field has no value");
//     console.log("somthing has no value");
//   } else {
//     if (usernameAddress == getUser && passwordAddress == getPass && done==='True') {

//         showAlert(`Login successfull, hi ${usernameAddress}`,'success');
//         window.location.assign('https://codewithtda.github.io/My-Website/')
//         // window.history.go(-2)
//     } else {
//       showAlert("Something is wrong",'danger');
//     }
//   }
// }
// const alertPlaceholder = document.getElementById('liveAlertPlaceholder')
// const appendAlert = (message, type) => {
//   const wrapper = document.createElement('div')
//   wrapper.innerHTML = [
//     `<div class="alert alert-${type} alert-dismissible" role="alert">`,
//     `   <div>${message}</div>`,
//     '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
//     '</div>'
//   ].join('')
//   alertPlaceholder.append(wrapper)
// }
// function showAlert(message,type){
//     alertPlaceholder.innerHTML=""
//     // const alertTrigger = document.getElementById('login')
//     // console.log("in ShowAlert",alertTrigger);
// // if (alertTrigger) {
// //   alertTrigger.addEventListener('click', () => {
//     appendAlert(message,type)
// //   })
// // }
// }

const loginForm = document.getElementById('form');
const responseMsg = document.getElementById('liveAlertPlaceholder');
const loginApiUrl = window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000/api/login"
  : "https://backend-v8t8.onrender.com/api/login";
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault(); // Page reload hone se rokne ke liy
  console.log("login form submit hua");
  localStorage.setItem('token', "sakfj");
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(loginApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    if (response.ok) {
      responseMsg.style.color = 'green';
      responseMsg.textContent = data.message;

      // Token ko browser mein save karein (aage protected pages ke liye)
      await localStorage.setItem('token', `${data.token}`);
// Login ke baad dashboard par redirect karne ke liye:
      window.location.href = '../index.html';
    } else {
      responseMsg.style.color = 'red';
      responseMsg.textContent = data.message || 'Login failed!';
    }
  } catch (error) {
    responseMsg.style.color = 'red';
    responseMsg.textContent = 'Server se connect nahi ho paya!';
    console.error('Error:', error);
  }
});