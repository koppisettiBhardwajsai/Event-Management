const flash = require('connect-flash');
const Analysis = require('../models/analysis');
const events = require('../models/events');

// Function to handle participant registration for an event

const registerParticipant = async (req, res) => {
    try {
        // Check if the user is authenticated
        if (!req.isAuthenticated()) {
            return res.redirect('/login'); // Redirect to login if not authenticated
        }

        const { eventName, participantName, Organizationname } = req.body;

        // Check if the participant is already registered for this event
        const existingParticipant = await Analysis.findOne({
            eventName,
            'participants.username': req.user.username,
        });

        if (existingParticipant) {
            // Participant is already registered
            req.flash('error', 'You have already registered for this event');
            return res.redirect('/events');
        }

        await Analysis.findOneAndUpdate(
            { eventName },
            {
                $push: {
                    participants: {
                        username: req?.user?.username,
                        participantName,
                        organizationName: Organizationname,
                    },
                },
                $inc: { totalRegistrations: 1 },
            },
            { new: true, upsert: true }
        );
         req.flash('success', 'You have successfully registered for this event!');
        res.redirect('/events');
    } catch (error) {
        res.redirect('/events');
        throw error
    }
};


// Function to fetch analytics data
const getAnalyticsData = async (req, res) => {
    try {
        if (!req.isAuthenticated()) {
            return res.redirect('/login'); 
        }
        const analyticsData = await Analysis.find();

        // Extract relevant data for charts
        const eventNames = analyticsData.map(data => decodeURIComponent(data.eventName));
        const registrationCounts = analyticsData.map(data => data.totalRegistrations);

        res.render('analytics', { eventNames, registrationCounts });
    } catch (error) {
        throw error
    }
};

// Function to create a new event
const createEvent = async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.redirect('/login'); // Redirect to login if not authenticated
    }
    try {
            const {
                eventname,
                eventdescription,
                eventdate,
                eventtime,
                eventvenue,
                eventorganizer,
                eventorganizeremail,
                eventorganizerphonenumber
            } = req.body;

            const event = new events({
                eventname,
                eventdescription,
                eventdate,
                eventtime,
                eventvenue,
                eventorganizer,
                eventorganizeremail,
                eventorganizerphonenumber
            });

            await event.save();
            req.flash('message', 'Event added successfully');
            res.redirect('/events');
        } catch (error) {
            res.redirect('/events');
        }
};

// Function to update an existing event (admin only)
const updateEvent = async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }

    if (req.user?.role !== 'admin') {
        req.flash('error', 'You are not authorized to update events');
        return res.redirect('/events');
    }

    const { id } = req.params;
    const {
        eventname,
        eventdescription,
        eventdate,
        eventtime,
        eventvenue,
        eventorganizer,
        eventorganizeremail,
        eventorganizerphonenumber
    } = req.body;

    try {
        const updated = await events.findByIdAndUpdate(
            id,
            {
                eventname,
                eventdescription,
                eventdate,
                eventtime,
                eventvenue,
                eventorganizer,
                eventorganizeremail,
                eventorganizerphonenumber
            },
            { new: true }
        );

        if (!updated) {
            req.flash('error', 'Event not found');
        } else {
            req.flash('message', 'Event updated successfully');
        }
    } catch (error) {
        req.flash('error', 'Failed to update event');
    }

    res.redirect('/events');
};

// Function to delete an event
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteevent = await events.findById(id);
        await events.findByIdAndDelete(id);

        await Analysis.deleteOne({ eventName: deleteevent.eventname });

        req.flash('message', 'Event deleted successfully');
        res.redirect('/events');
    } catch (error) {
        throw error;
    }
};

module.exports = {
    registerParticipant,
    getAnalyticsData,
    createEvent,
    updateEvent,
    deleteEvent,
};

