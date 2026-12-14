const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

//Form for changing users password
const PasswordChange = () => {
    //Sends old and new passwords to server and shows result
    const handleSubmit = async (e) => {
        e.preventDefault();
        const currentPassword = e.target.querySelector('#currentPassword').value;
        const newPassword = e.target.querySelector('#newPassword').value;
        const confirmPassword = e.target.querySelector('#confirmPassword').value;
        const response = await fetch('/changePassword', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                currentPassword,
                newPassword,
                confirmPassword,
            }),
        });

        const data = await response.json();
        alert(data.message || data.error);
        if (response.ok) {
            e.target.reset();
        }
    };

    return (
        <section className="passwordChange">
            <h2>Change Password</h2>
            <form onSubmit={handleSubmit}>
                <input id="currentPassword" type="password" placeholder="Current password" required />
                <input id="newPassword" type="password" placeholder="New password" required />
                <input id="confirmPassword" type="password" placeholder="Confirm new password" required />
                <button type="submit">Change Password</button>
            </form>
        </section>
    );
};


//Users rates from 1-5 stars. These stars are clickable, and fill in when clicked
const StarRating = (props) => {
    const rating = props.rating || 0;
    const stars = [1, 2, 3, 4, 5];

    return (
        <span className="starRating">
            {stars.map((star) => (
                <button
                    key={star}
                    type="button"
                    className={star <= rating ? 'star filled' : 'star'}
                    disabled={!props.onChange}
                    //Clicking the star that's already selected clears the rating. Convenient!
                    onClick={() => props.onChange(star === rating ? 0 : star)}
                >
                    {star <= rating ? '\u2605' : '\u2606'}
                </button>
            ))}
        </span>
    );
}

//Form to add a game
const GameForm = (props) => {
    const [rating, setRating] = useState(0);
    const handleSubmit = async (e) => {
        e.preventDefault();

        

        const title = e.target.querySelector('#gameTitle').value;
        const hours = e.target.querySelector('#gameHours').value;
        const status = e.target.querySelector('#gameStatus').value;

        if (!title || hours === '') {
            props.setError('Please fill in all required fields.');
            return;
        }

        const response = await fetch('/addGame', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                hours: Number(hours),
                status,
                rating,
            }),
        });

        const data = await response.json();

        if (data.error) {
            props.setError(data.error);
            return;
        }

        e.target.reset();
        setRating(0);
        props.setError('');
        props.triggerReload();
    };

    return (
        <section className="gameForm">
            <h2>Add a Game</h2>
            <form onSubmit={handleSubmit}>
                <label htmlFor="gameTitle">Game Title</label>
                <input id="gameTitle" type="text" placeholder="Enter game title" />

                <label htmlFor="gameHours">Hours Played</label>
                <input id="gameHours" type="number" min="0" step="1" placeholder="0" />

                <label htmlFor="gameStatus">Status</label>
                <select id="gameStatus">
                    <option value="Backlog">Backlog</option>
                    <option value="Playing">Playing</option>
                    <option value="Completed">Completed</option>
                </select>

                <label>Rating (optional)</label>
                <StarRating rating={rating} onChange={setRating} />

                <button type="submit">Add Game</button>
            </form>
        </section>
    );
};

//Shows a game which can be edited when the Edit button is pressed
const GameCard = (props) => {
    const game = props.game;
    const [editing, setEditing] = useState(false);
    const [editRating, setEditRating] = useState(game.rating || 0);

    //Sends edited game to server, then reloads the list.
    const handleUpdate = async (e) => {
        e.preventDefault();

        const response = await fetch('/updateGame', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: game._id,
                title: e.target.querySelector('#editTitle').value,
                hours: Number(e.target.querySelector('#editHours').value),
                status: e.target.querySelector('#editStatus').value,
                rating: editRating,
            }),
        });
        const data = await response.json();

        if (data.error) {
            alert(data.error);
            return;
        }
        setEditing(false);
        props.triggerReload();
    };

    //Server deletes the game, then reloads the list.
    const handleDelete = async () => {
        const response = await fetch('/deleteGame', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: game._id }),
        });
        const data = await response.json();

        if (data.error) {
            alert(data.error);
            return;
        }
        props.triggerReload();
    };

    if (editing) {
        return (
            <article className="gameCard">
                <form onSubmit={handleUpdate}>
                    <input id="editTitle" defaultValue={game.title} required />
                    <input id="editHours" type="number" min="0" step="1" defaultValue={game.hours} required />

                    <select id="editStatus" defaultValue={game.status}>
                        <option value="Backlog">Backlog</option>
                        <option value="Playing">Playing</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <StarRating rating={editRating} onChange={setEditRating} />

                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                </form>
            </article>
        );}

    return (
        <article className="gameCard">
            <h3>{game.title}</h3>
            <p>{game.hours} hours played</p>
            <p>Status: {game.status}</p>
            <StarRating rating={game.rating} />
            <button onClick={() => setEditing(true)}>Edit</button>
            <button onClick={handleDelete}>Delete</button>
        </article>
    );
};

//Shows the games stats (hours played, rating, and completed games)
const GameStats = (props) => {
    const totalGames = props.games.length;

    //reduce adds up the hours
    const totalHours = props.games.reduce((total, game) => {
        return total + game.hours;
    }, 0);

    //filter keeps only completed games
    const completedGames = props.games.filter((game) => {
        return game.status === 'Completed';
    }).length;

    return (
        <section className="gameStats">
            <h2>Stats</h2>
            <p>Total Games: {totalGames}</p>
            <p>Total Hours: {totalHours}</p>
            <p>Completed Games: {completedGames}</p>
        </section>
    );
};

//Loads and shows the users games, which are filtered by the search box and status dropdown
const GameList = (props) => {
    const [games, setGames] = useState([]);
    const [search, setSearch] = useState('');


    const [statusFilter, setStatusFilter] = useState('All');

    //Re-runs whenever props.reloadGames changes
    useEffect(() => {
        const loadGames = async () => {
            const response = await fetch('/getGames');
            const data = await response.json();

            if (response.ok) {
                setGames(data.games);
            }
        };

        loadGames();
    }, [props.reloadGames]);

    if (games.length === 0) {
        return <p className="emptyGames">Your library is empty</p>;
    }

    return (
        <>
        <GameStats games={games} />
        <input
            type="text"
            placeholder="Search games..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />
        <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
        >
            <option value="All">All Games</option>
            <option value="Backlog">Backlog</option>
            <option value="Playing">Playing</option>
            <option value="Completed">Completed</option>
        </select>
        
        <div className="gameList">
            {games
            .filter((game) =>
                    game.title.toLowerCase().includes(search.toLowerCase()) && (statusFilter === 'All' || game.status === statusFilter)
                )
            .map((game) => (
                <GameCard key={game._id} game={game} triggerReload={props.onReload}/>
            ))}
        </div>
        </>
    );
};

//Deluxe membership subscription 
const DeluxeSection = () => {
    const [deluxe, setDeluxe] = useState(false);

    useEffect(() => {
        const loadDeluxe = async () => {
            const response = await fetch('/getDeluxe');
            const data = await response.json();

            if (response.ok) {
                setDeluxe(data.deluxe);
            }
        };

        loadDeluxe();
    }, []);

    const toggleDeluxe = async () => {
        const response = await fetch('/toggleDeluxe', {
            method: 'POST',
        });

        const data = await response.json();

        if (response.ok) {
            setDeluxe(data.deluxe);
        } else {
            alert(data.error);
        }
    };

    return (
        <section className="deluxeSection">
            <h2>Deluxe Membership</h2>
            <p>
                {deluxe
                    ? 'You unlocked unlimited game storage!'
                    : 'Regular accounts can only store up to 10 games.'}
            </p>
            <button onClick={toggleDeluxe}>
                {deluxe ? 'Disable Deluxe' : 'Upgrade to Deluxe'}
            </button>
        </section>
    );
};

//Library page
const App = () => {
    const [reloadGames, setReloadGames] = useState(false);
    const [error, setError] = useState('');

    return (
        <main className="gameLibrary">
            <header className="libraryHeader">
                <p>PROJECT 2</p>
                <h1>Game Library</h1>
            </header>

            {error && <p className="errorMessage">{error}</p>}

            <PasswordChange />

            <DeluxeSection />

            <GameForm
                setError={setError}
                triggerReload={() => setReloadGames(!reloadGames)}
            />

            <section className="librarySection">
                <h2>Your Games</h2>
                <GameList reloadGames={reloadGames} onReload={() => setReloadGames(!reloadGames)}/>
            </section>
        </main>
    );
};

//Runs when page loads
const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render(<App />);
};

window.onload = init;