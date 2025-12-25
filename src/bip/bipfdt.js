

var BIPAddress = require('./address');
var FdtItem = require('./FdtItem');
var FDT_ITEM_SIZE = FdtItem.size();


function FDTable() {
    this.size = 0;
    this.capacity = 0;
    this.buffer = null;
}


FDTable.pull = function (bpb) {

    if (bpb.length % FDT_ITEM_SIZE)
        return;

    var fdt = new FDTable();

    fdt.capacity = bpb.length;
    fdt.size = bpb.length;
    fdt.buffer = bpb.pullBuffer(bpb.length);

    return fdt;
};

function fdt_find_item(fdt, fd) {
    var pos = fdt.data.indexOf(fd.data);
    return pos !== -1 && pos < fdt.size ? pos : null;
}


FDTable.prototype.count = function () {
    return this.size / FDT_ITEM_SIZE;
};

FDTable.prototype.add = function (fd) {

    var pos = this.size;
    this.size += FDT_ITEM_SIZE;
    assert(this.size <= this.capacity);
    fd.data.copy(this.buffer, pos);
    return this.count();
};

FDTable.prototype.remove = function (fd) {

    var pos = fdt_find_item(this, fd);
    if (pos) {
        this.buffer.copy(this.buffer, pos, pos + FDT_ITEM_SIZE);
        this.size -= fd.size();
        this.buffer.fill(0, this.size);
    }
    return this.count();
};

FDTable.prototype.toJSON = function () {

    var a = [],
        i,
        n = this.count();
    
    for (; i < n; i += 1) {
        a.push(FdtItem.from(this.data, i * FDT_ITEM_SIZE).toJSON());
    }

    return a;
};

