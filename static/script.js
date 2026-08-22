// Wait until page is fully loaded
document.addEventListener("DOMContentLoaded", function () {

    const form = document.querySelector("form");
    const button = document.querySelector("button");
    const input = document.querySelector("input");

    if(form){

        form.addEventListener("submit", function(){

            button.disabled = true;

            button.innerHTML = "🔍 Detecting...";

        });

    }

    // Input animation

    input.addEventListener("focus", function(){

        input.style.boxShadow = "0 0 20px #00e5ff";

    });

    input.addEventListener("blur", function(){

        input.style.boxShadow = "none";

    });

});