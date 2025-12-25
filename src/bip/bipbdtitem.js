var BIPAddress = require('./address');
var util = require('util');

var BDTITEM_SIZE = 10;
var MASK_OFFSET = 6;

function BdtItem() {
    this.data = Buffer.size(BDTITEM_SIZE);
}

util.inherits(BdtItem, BIPAddress.prototype);

BdtItem.size = function () { return BDTITEM_SIZE; }

BdtItem.from = function () {

    if (arguments[0] instanceof Buffer) {
        return fromBuffer(arguments[0], arguments[1]);
    }

    throw 'illegal argument expected Buffer';
};

BdtItem.prototype.size = BdtItem.size;

BdtItem.prototype.mask = function () {
    return this.data.readUInt32BE(MASK_OFFSET);
};

BdtItem.prototype.toJSON = function () {

    return {
        address: this.address(),
        port: this.port(),
        mask: this.mask()
    };
};

function fromBuffer(buffer, offset) {

    var item = new BdtItem();
    offset = offset || 0;
    item.data = buffer.slice(offset, offset + 4);
    return item;
}
