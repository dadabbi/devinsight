let chart;

async function searchUser() {

    const username =
    document.getElementById("username").value.trim();

    if(!username){
        return;
    }

    document.getElementById("loading").style.display =
    "block";

    document.getElementById("profile").innerHTML = "";
    document.getElementById("stats").innerHTML = "";
    document.getElementById("repos").innerHTML = "";

    try{

        const userResponse =
        await fetch(
            `https://api.github.com/users/${username}`
        );

        if(!userResponse.ok){
            throw new Error();
        }

        const user =
        await userResponse.json();

        const repoResponse =
        await fetch(user.repos_url);

        const repos =
        await repoResponse.json();

        const totalStars =
        repos.reduce(
            (sum, repo) =>
            sum + repo.stargazers_count,
            0
        );

        const languageCount = {};

        repos.forEach(repo=>{

            const language =
            repo.language || "Other";

            languageCount[language] =
            (languageCount[language] || 0) + 1;

        });

        const topLanguage =
        Object.keys(languageCount).length > 0
        ?
        Object.keys(languageCount).reduce(
            (a,b)=>
            languageCount[a] >
            languageCount[b]
            ? a
            : b
        )
        :
        "N/A";

        document.getElementById("profile").innerHTML = `

        <div class="profile-card">

            <img src="${user.avatar_url}">

            <div class="profile-info">

                <h2>${user.name || user.login}</h2>

                <p>@${user.login}</p>

                <p>Followers : ${user.followers}</p>

                <p>Following : ${user.following}</p>

                <p>Public Repositories : ${user.public_repos}</p>

                <p>Total Stars : ${totalStars}</p>

                <p>Primary Language : ${topLanguage}</p>

                <p>
                Developer Rank :
                ${getRank(totalStars)}
                </p>

            </div>

        </div>
        `;

        document.getElementById("stats").innerHTML = `

        <div class="stats-grid">

            <div class="stat-box">
                <h3>${repos.length}</h3>
                <p>Repositories</p>
            </div>

            <div class="stat-box">
                <h3>${totalStars}</h3>
                <p>Total Stars</p>
            </div>

            <div class="stat-box">
                <h3>${user.followers}</h3>
                <p>Followers</p>
            </div>

        </div>
        `;

        drawChart(languageCount);

        displayRepositories(repos);

    }
    catch{

        document.getElementById("profile").innerHTML =
        `
        <div class="error">
        User not found
        </div>
        `;
    }

    document.getElementById("loading").style.display =
    "none";
}

function getRank(stars){

    if(stars > 500){
        return "Legend";
    }

    if(stars > 100){
        return "Advanced";
    }

    if(stars > 20){
        return "Intermediate";
    }

    return "Beginner";
}

function drawChart(data){

    const ctx =
    document.getElementById("languageChart");

    if(chart){
        chart.destroy();
    }

    chart = new Chart(ctx,{

        type:"doughnut",

        data:{

            labels:
            Object.keys(data),

            datasets:[{

                data:
                Object.values(data)

            }]
        }

    });
}

function displayRepositories(repos){

    const sortedRepos =
    repos
    .sort(
        (a,b)=>
        b.stargazers_count -
        a.stargazers_count
    )
    .slice(0,5);

    let html =
    "<h2>Top Repositories</h2><br>";

    sortedRepos.forEach(repo=>{

        html += `

        <div class="repo-card">

            <h3>${repo.name}</h3>

            <p>
            ${repo.description || "No description"}
            </p>

            <p>
            ⭐ ${repo.stargazers_count}
            </p>

            <p>
            ${repo.language || "Unknown"}
            </p>

        </div>

        `;
    });

    document.getElementById("repos").innerHTML =
    html;
}