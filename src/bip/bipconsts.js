



exports.MESSAGE_TYPE = 0x81;

exports.HEADER_SIZE = 4;

exports.resultCodes = {
    SUCCESS: 0x0000,
    BDT_WRITE_NAK: 0x0010,
    BDT_READ_NAK: 0x0020,
    FD_REGISTER_NAK: 0x0030,
    FDT_READ_NAK: 0x0040,
    FD_DELETE_NAK: 0x0050,
    BCAST_NAK: 0x0060
};

exports.commands = {
    RESULT: 0x00,
    BDT_WRITE: 0x01,
    BDT_READ: 0x02,
    BDT_READ_ACK: 0x03,
    NPDU_FWD: 0x04,
    FD_REGISTER: 0x05,
    FDT_READ: 0x06,
    FDT_READ_ACK: 0x07,
    FD_DELETE: 0x08,
    NPDU_DIST_BCAST: 0x09,
    NPDU_UNICAST: 0x0a,
    NPDU_BCAST: 0x0b,
    SECURE: 0x0c
};
