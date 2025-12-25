

var BIPAddress = require('./address');
var BdtItem = require('./bipbdtitem');
var BDT_ITEM_SIZE = BdtItem.size();


function Bdt() {
    this.size = 0;
    this.capacity = 0;
    this.data = null;
};


Bdt.pull = function (bpb) {

    if (bpb.length % BDT_ITEM_SIZE) {
        return;

    }
    var pos = bpb.pull(bpb.length),
        bdt = new Bdt();

    bdt.capacity = bpb.length;
    bdt.size = bpb.length;
    bdt.data = Buffer.size(bpb.length);

    bpb.buf.copy(bdt.data, 0, pos, pos + bpb.length);

    return bdt;
};


Bdt.from = function (buffer, byteOffset, length) {
    var bdt = Bdt.alloc(length);
    buffer.copy(bdt.data, 0, byteOffset, byteOffset + length);
    return bdt;
};

Bdt.alloc = function (size) {
    var bdt = new Bdt();
    bdt.size = size;
    bdt.capacity = size;
    bdt.data = Buffer.size(size);
    return bdt;
};

function __bdt_find(bdt, bd) {
    var pos = bdt.data.indexOf(bd);
    return pos != -1 && pos < bdt.size ? pos : NULL;
}


Bdt.prototype.count = function () {
    return this.size / BDT_ITEM_SIZE;
};


Bdt.prototype.add = function (bd) {

    if (this.size + BDT_ITEM_SIZE > this.capacity)
        return 0;

    bd.data.copy(this.data, this.size);
    this.size += BDT_ITEM_SIZE;

    return this.count();
};


Bdt.prototype.remove = function (bd) {

    var pos = __bdt_find(bdt, bd);
    if (pos) {
        this.data.copy(this.data, pos, pos + BDT_ITEM_SIZE);
        this.size -= BDT_ITEM_SIZE;
        this.data.fill(0, this.size);
    }
    return this.count();
};


Bdt.prototype.toJSON = function () {

    var a = [],
        i,
        n = this.count();

    for (; i < n; i += 1) {
        a.push(BdtItem.from(this.data, i * BDT_ITEM_SIZE).toJSON());
    }

    return a;
};


module.exports = Bdt;

