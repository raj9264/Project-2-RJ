const controllers = require('./controllers');
const mid = require('./middleware');

//Connects each URL to its middleware and controller
const router = (app) => {

    app.get('/maker', mid.requiresLogin, (req, res) => {
        return res.render('app');
    });

    app.get('/getGames', mid.requiresLogin, controllers.Game.getGames);
    app.post('/addGame', mid.requiresLogin, controllers.Game.addGame);

    app.post('/changePassword', mid.requiresLogin, controllers.Account.changePassword);

    app.post('/toggleDeluxe', mid.requiresLogin, controllers.Account.toggleDeluxe);
    app.get('/getDeluxe', mid.requiresLogin, controllers.Account.getDeluxe);

    app.post('/updateGame', mid.requiresLogin, controllers.Game.updateGame);

    app.post('/deleteGame', mid.requiresLogin, controllers.Game.deleteGame);

    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout,  controllers.Account.login);

    app.post('/signup', mid.requiresSecure, mid.requiresLogout,  controllers.Account.signup);

    app.get('/logout', mid.requiresSecure, mid.requiresLogin,  controllers.Account.logout);
    app.get('/', mid.requiresSecure, mid.requiresLogout,  controllers.Account.loginPage);

    app.use((req, res) => res.status(404).render('notFound'));
};

module.exports = router;
