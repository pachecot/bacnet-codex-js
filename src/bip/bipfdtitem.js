
var BIPAddress = require('./address');
var util = require('util');
var FDT_ITEM_SIZE = 10;
var TTL_OFFSET = 6;
var TTR_OFFSET = 8;

module.exports = FdtItem;

function FdtItem() {
    this.data = this.data || Buffer.size(FDT_ITEM_SIZE);
}

util.inherits(FdtItem, BIPAddress.prototype);

FdtItem.size = function () { return FDT_ITEM_SIZE; };

FdtItem.from = function () {

    if (arguments[0] instanceof Buffer) {
        return fromBuffer(arguments[0], arguments[1]);
    }

    throw 'illegal argument expected Buffer';
};


FdtItem.prototype.size = FdtItem.size;

FdtItem.prototype.time_to_live = function () {
    return this.data.readUInt16BE(TTL_OFFSET);
};

FdtItem.prototype.time_to_remain = function () {
    return this.data.readUInt16BE(TTR_OFFSET);
};

BdtItem.prototype.toJSON = function () {

    return {
        address: this.address(),
        port: this.port(),
        time_to_live: this.time_to_live(),
        time_to_remain: this.time_to_remain()
    };
};

function fromBuffer(buffer, offset) {

    var item = new FdtItem();
    offset = offset || 0;
    item.data = buffer.slice(offset, offset + 4);
    return item;
}
