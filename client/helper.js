//Shows error message on login page
const handleError = (message) => {
  document.getElementById('errorMessage').textContent = message;
  document.getElementById('loginMessage').classList.remove('hidden');
};

//Sends a POST request and follows any redirect or shows any error from server
const sendPost = async (url, data, handler) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  document.getElementById('loginMessage').classList.add('hidden');

  if(result.redirect) {
    window.location = result.redirect;
  }

  if(result.error) {
    handleError(result.error);
  }

  if(handler) {
    handler(result);
  }
};

//Hides the error
const hideError = () => {
    document.getElementById('loginMessage').classList.add('hidden');
};

module.exports = {
    handleError,
    sendPost,
    hideError,
};