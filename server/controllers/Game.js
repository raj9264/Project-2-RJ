const models = require('../models');
const Game = models.Game;

//Adds a game inserted by the user
const addGame = async (req, res) => {
    //console.log(req.body);
    if(!req.body.title || !req.body.status || req.body.hours === undefined) {
        return res.status(400).json({ error: 'Fill in all fields' });
    }

    const gameData = {
        title: req.body.title,
        hours: req.body.hours,
        status: req.body.status,
        rating: req.body.rating || null,
        owner: req.session.account._id,
    };

    try {
        const account = await models.Account.findById(req.session.account._id);

        //Regular accounts can only store 10 games. Deluxe members get infinite storage.
        if (!account.deluxe) {
            const gameCount = await Game.countDocuments({
                owner: req.session.account._id,
            });

            if (gameCount >= 10) {
                return res.status(403).json({
                    error: 'Regular accounts can only keep track of 10 games. Upgrade to DELUXE! for unlimited game storage.', //fork over that cash pal
                });
            }
        }
        const newGame = new Game(gameData);
        await newGame.save();

        return res.status(201).json({ game: newGame });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ error: 'Could not add game' });
    }
};

//Returns games inserted by the user
const getGames = async (req, res) => {
    try{
        const query = {owner: req.session.account._id}; //Filtering by the owner makes sure the users games stay private
        const games = await Game.find(query).lean().exec();

        return res.json({games});
    } catch (err) {
        console.error(err);
        return res.status(500).json({error: 'Could not retrieve games'});
    }
};

//Updates a game
const updateGame = async (req, res) => {
    const gameData = {
        title: req.body.title,
        hours: req.body.hours,
        status: req.body.status,
        rating: req.body.rating || null, //Giving no stars to something just means it's not rated
    };

    try {
        const game = await Game.findOneAndUpdate(
            { _id: req.body.id, owner: req.session.account._id },
            gameData,
            { new: true, runValidators: true }
        );

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        return res.json({ game });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ error: 'Could not update game' });
    }
};

//Deletes a game
const deleteGame = async (req, res) => {
    try {
        const game = await Game.findOneAndDelete({
            _id: req.body.id,
            owner: req.session.account._id,
        });

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        return res.json({ message: 'Game deleted' });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ error: 'Could not delete game' });
    }
};

module.exports = {
    addGame,
    getGames,
    updateGame,
    deleteGame
};
