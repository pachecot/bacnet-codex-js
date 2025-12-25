
var ipv4 = require('../util/ipv4');
var BIPADDR_SIZE = 6,
    PORT_OFFSET = 4;

module.exports = BIPAddress;

function BIPAddress() {
    this.data = this.data || Buffer.size(BIPADDR_SIZE);
}


BIPAddress.pull = function (bpb) {

    var address = new BIPAddress(),
        size = address.size(),
        pos = bpb.pull(size);

    if (bpb.buf.copy(address.data, 0, pos, pos + size) === size) {
        return address;
    }
    return null;

};

BIPAddress.size = function () {
    return BIPADDR_SIZE;
};

BIPAddress.from = function (address, port) {
    var addr = new BIPAddress();
    setAddress(addr, address);
    setPort(addr, port);
    return addr;
};







BIPAddress.prototype.address = function () {
    return ipv4.from(this.data);
};

BIPAddress.prototype.port = function () {
    return this.data.readUInt16BE(PORT_OFFSET);
};


BIPAddress.prototype.toJSON = function () {
    this.data.readUInt32BE(0);
    this.data.readUInt16BE(PORT_OFFSET);
};



BIPAddress.prototype.size = BIPAddress.size;


function fromBuffer(buffer, offset) {

    offset = offset || 0;
    return [buffer[offset], buffer[offset + 1], buffer[offset + 2], buffer[offset + 3]].join('.');
}

function from(buffer, offset) {

    if (arguments[0] instanceof Buffer) {
        return fromBuffer(arguments[0], arguments[1]);
    }
}


function setAddress(bipAddress, address) {
    if (typeof address === 'number') {
        bipAddress.data.writeUInt32BE(address, 0);
    }
}

function setPort(bipAddress, port) {
    if (typeof port === 'number') {
        bipAddress.data.writeUInt16BE(port, PORT_OFFSET);
    }
}


