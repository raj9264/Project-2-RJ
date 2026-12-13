const bcrypt = require('bcrypt');
const models = require('../models');
const Account = models.Account;

const loginPage = (req, res) => {
    return res.render('login');
};


const logout = (req, res) => {
    req.session.destroy();
    res.redirect('/');
};

const login = (req, res) => {
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;

    if(!username || !pass) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    return Account.authenticate(username, pass, (err, account) => {
        if(err || !account) {
            return res.status(401).json({ error: 'Wrong username or password!' });
        }

        req.session.account = Account.toAPI(account);

        return res.json({ redirect: '/maker' });
    });
};


const signup = async (req, res) => {
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;
    const pass2 = `${req.body.pass2}`;

    if (!username || !pass || !pass2) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    if (pass !== pass2) {
        return res.status(400).json({ error: 'Passwords do not match!' });
    }

    try {
        const hash = await Account.generateHash(pass);
        const newAccount = new Account({username, password: hash});
        await newAccount.save();
        req.session.account = Account.toAPI(newAccount);
        return res.json({ redirect: '/maker' });
    } catch (err) {
        console.log(err);
        if(err.code === 11000) {
            return res.status(400).json({ error: 'Username already in use!' });
        }
        return res.status(500).json({ error: 'An error occured!' });
    }
};

const changePassword = async (req, res) => {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ error: 'Fill in all fields.' });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({ error: 'New passwords do not match.' });
    }

    try {
        const account = await Account.findOne({username: req.session.account.username});
        if (!account) {
            return res.status(404).json({ error: 'Account not found.' });
        }

        const matches = await bcrypt.compare(currentPassword, account.password);

        if (!matches) {
            return res.status(401).json({ error: 'Current password is incorrect.' });
        }

        account.password = await Account.generateHash(newPassword);
        await account.save();

        return res.json({ message: 'Password changed successfully.' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Could not change password.' });
    }
};

const toggleDeluxe = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id);

        console.log('Before:', account.deluxe);

        if (!account) {
            return res.status(404).json({ error: 'Account not found.' });
        }

        account.deluxe = !account.deluxe;
        await account.save();

         console.log('After:', account.deluxe);

        return res.json({ deluxe: account.deluxe });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Could not update Deluxe membership.' });
    }
};

const getDeluxe = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id);

        if (!account) {
            return res.status(404).json({ error: 'Account not found.' });
        }

        return res.json({ deluxe: account.deluxe });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Could not retrieve Deluxe status.' });
    }
};

module.exports = {
    loginPage,
    login,
    logout,
    signup,
    changePassword,
    toggleDeluxe,
    getDeluxe
};
