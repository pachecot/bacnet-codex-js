
var util = require('util');
var events = require('events');
var BPBuffer = require('../bpbuffer');
var biphandler = require('./biphandler');


function Bip() {
    events.EventEmitter.call(this);
}

util.inherits(Bip, events.EventEmitter.prototype);

Bip.from = function (server) {

    var bip = new Bip();
    bip.server = server;

    server.setBroadcast(true);
    
    server.on('error', function (err) {
        bip.emit('error', err);
    });

    server.on('message', function (msg, rinfo) {
        var bpb = BPBuffer.from(msg);
        bpb.source_address = rinfo;
        biphandler(bip, bpb);
    });
    
    server.on('listening', function () {
        bip.address = server.address();
    });

    return bip;
};

Bip.prototype.send = function (bpb) {
    var dinfo = bpb.destination_address;
    this.server.send(bpb.get(),dinfo.address, dinfo.port)
};

module.exports = Bip;


